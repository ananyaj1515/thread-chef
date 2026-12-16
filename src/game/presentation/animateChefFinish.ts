import * as THREE from "three";

function createCheckmark(): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Could not create checkmark canvas context");
  }

  context.fillStyle = "#45a35a";
  context.beginPath();
  context.arc(64, 64, 54, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "white";
  context.lineWidth = 14;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  context.moveTo(34, 65);
  context.lineTo(54, 84);
  context.lineTo(94, 43);
  context.stroke();

  const material = new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(canvas),
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.name = "completion:checkmark";
  sprite.renderOrder = 10;
  return sprite;
}

export function animateChefFinish(
  kitchen: THREE.Group,
  chefId: string,
  counterId: string,
  duration = 900,
): Promise<void> {
  const chef = kitchen.getObjectByName(chefId);
  const board = kitchen.getObjectByName(`${counterId}:cutting-board`);

  if (!chef) throw new Error(`Unknown chef: ${chefId}`);
  if (!board) throw new Error(`Unknown cutting board for ${counterId}`);

  const plate = new THREE.Group();
  plate.name = `dish:${chefId}`;

  const plateMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.43, 0.05, 28),
    new THREE.MeshStandardMaterial({
      color: "#fff8ec",
      roughness: 0.55,
    }),
  );
  plateMesh.position.y = 0.025;
  plateMesh.castShadow = true;
  plateMesh.receiveShadow = true;
  plate.add(plateMesh);
  plate.position.set(0, 0.035, 0);
  plate.scale.setScalar(0.001);
  board.add(plate);

  const checkmark = createCheckmark();
  checkmark.position.set(0, 1.75, 0);
  checkmark.scale.setScalar(0.001);
  chef.add(checkmark);

  const material = checkmark.material;

  return new Promise((resolve) => {
    const startTime = performance.now();

    function update(currentTime: number): void {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const pop = Math.sin(Math.min(progress * 1.5, 1) * Math.PI);

      plate.scale.setScalar(eased);
      checkmark.scale.setScalar(0.72 + pop * 0.18);
      checkmark.position.y = 1.65 + eased * 0.25;
      material.opacity = progress < 0.72
        ? 1
        : 1 - (progress - 0.72) / 0.28;

      if (progress < 1) {
        requestAnimationFrame(update);
        return;
      }

      checkmark.removeFromParent();
      material.map?.dispose();
      material.dispose();
      plate.scale.setScalar(1);
      resolve();
    }

    requestAnimationFrame(update);
  });
}
