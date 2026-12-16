import "./style.css";
import * as THREE from "three";
import { createKitchen } from "./game/scene/createKitchen";
import { renderPlanningPanel } from "./game/ui/renderPlanningPanel";
import { renderTimelinePanel } from "./game/ui/renderTimelinePanel";
import {
  appendInstruction,
  clearSchedule,
  isScheduleComplete,
  undoLastEntry,
} from "./game/engine";
import type { ExecutionEvent, ScheduleEntry } from "./game/engine";
import { level0 } from "./game/levels/level0";
import { runPlayback } from "./game/playback/runPlayback";
import { presentExecutionEvent } from "./game/presentation/presentExecutionEvent";
import { resetKitchenPresentations } from "./game/presentation/resetKitchenPresentation";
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

const algorithmPanel = document.querySelector<HTMLElement>("#algorithm-panel");

if (!algorithmPanel) {
  throw new Error("Could not find #algorithm-panel");
}

const planningPanel = algorithmPanel;

let schedule: ScheduleEntry[] = [];
let isPlaying = false;
let isPlaybackFinished = false;
let activeInstructionId: string | null = null;
let playbackMessage = "Build a complete schedule to start playback.";


const timelinePanel = document.querySelector<HTMLElement>("#timeline-panel");

if (!timelinePanel) {
  throw new Error("Could not find #timeline-panel");
}

const executionTimeline = timelinePanel;

function renderPlanningInterface(): void {
  const hasEntries = schedule.length > 0;
  const canPlay = isScheduleComplete(level0, schedule) && !isPlaybackFinished;
  const canEdit = hasEntries && !isPlaying && !isPlaybackFinished;

  planningPanel.innerHTML = `
    <h2>Plan the shift </h2>
    ${renderPlanningPanel(level0, schedule, isPlaying || isPlaybackFinished)}
  `;

  executionTimeline.innerHTML = `
    <header class="timeline-header">
      <div>
        <h2>Execution Timeline</h2>
        <p class="playback-status" aria-live="polite">${playbackMessage}</p>
      </div>

      <div class="planning-controls">
        <button type="button" data-action="undo" ${canEdit ? "" : "disabled"}>
          Undo
        </button>
        <button type="button" data-action="clear"  ${canEdit ? "" : "disabled"}>
          Clear
        </button>
        <button type="button" class="play-button" data-action="play" ${canPlay && !isPlaying ? "" : "disabled"}>
          ${isPlaying ? "Playing…" : "Play"}
        </button>
        <button type="button" data-action="reset" ${isPlaybackFinished&& !isPlaying ? "": "disabled"}>
          Reset
        </button>
      </div>
    </header>

    ${renderTimelinePanel(level0, schedule, activeInstructionId)}
  `;
}

renderPlanningInterface();


planningPanel.addEventListener(
  "click",
  (event) => {
    if (isPlaying) {
      return;
    }

    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const button = target.closest<HTMLButtonElement>(
      ".instruction-card"
    );

    if (!button || button.disabled) {
      return;
    }

    const chefId = button.dataset.chefId;
    const instructionId = button.dataset.instructionId;

    if (!chefId || !instructionId) {
      return;
    }

    schedule = appendInstruction(
      schedule,
      level0,
      chefId,
      instructionId
    );

    renderPlanningInterface(); // update the algorithm panel after updated plan

  }
);

async function playCurrentSchedule(): Promise<void> {
  if (isPlaying || !isScheduleComplete(level0, schedule)) {
    return;
  }

  isPlaying = true;
  playbackMessage = "Starting playback…";
  renderPlanningInterface();

  const result = await runPlayback(
    level0,
    schedule,
    async (event: ExecutionEvent) => {
      activeInstructionId = event.type === "operation-completed"
        ? event.instructionId
        : null;
      
      playbackMessage = event.message;
      renderPlanningInterface();
      await presentExecutionEvent(kitchen, event);
    },
  );

  isPlaying = false;
  isPlaybackFinished = true;
  activeInstructionId = null;
  playbackMessage = result.state.phase === "completed"
    ? "Shift completed successfully."
    : result.events.at(-1)?.message ?? "Playback stopped.";
  renderPlanningInterface();
}

executionTimeline.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) {
    return;
  }

  const button = target.closest<HTMLButtonElement>("button[data-action]");
  if (!button || button.disabled || isPlaying) {
    return;
  }

  switch (button.dataset.action) {
    case "undo":
      schedule = undoLastEntry(schedule);
      playbackMessage = "Removed the latest instruction.";
      renderPlanningInterface();
      break;
    case "clear":
      schedule = clearSchedule();
      playbackMessage = "Schedule cleared.";
      renderPlanningInterface();
      break;
    case "play":
      void playCurrentSchedule();
      break;
    case "reset":
      resetKitchenPresentations(kitchen);
      schedule = clearSchedule();
      isPlaying = false;
      isPlaybackFinished = false;
      playbackMessage = "Build a complete schedule to begin simulation";
      renderPlanningInterface();
      break;
  }
});

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color("#d8c4b4");

// Camera
const aspect = gamePanel.clientWidth / gamePanel.clientHeight;
const camera = new THREE.PerspectiveCamera(32, aspect, 0.1, 100);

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

// Kitchen
const kitchen = createKitchen();
scene.add(kitchen);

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
