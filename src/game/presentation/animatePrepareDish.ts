import * as THREE from "three";


function animatePosition(
  object: THREE.Object3D,
  destination: THREE.Vector3,
  duration: number,
): Promise<void> {
  const start = object.position.clone();
  return new Promise((resolve) => {
    const startTime = performance.now();
    function update(currentTime: number): void {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const eased = progress * progress * (3 - 2 * progress);
      object.position.lerpVectors(start, destination, eased);
      if (progress < 1) {
        requestAnimationFrame(update);
        return;
      }
      object.position.copy(destination);
      resolve();
    }
    requestAnimationFrame(update);
  });
}

function animateRotation(
  object: THREE.Object3D,
  destination: THREE.Quaternion,
  duration: number,
): Promise<void> {
  const start = object.quaternion.clone();
  return new Promise((resolve) => {
    const startTime = performance.now();
    function update(currentTime: number): void {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const eased = progress * progress * (3 - 2 * progress);
      object.quaternion.slerpQuaternions(start, destination, eased);
      if (progress < 1) {
        requestAnimationFrame(update);
        return;
      }
      object.quaternion.copy(destination);
      resolve();
    }
    requestAnimationFrame(update);
  });
}

function createChoppedVegetable(resourceId: string): THREE.Group {
  const pieces = new THREE.Group();

  if (resourceId === "tomato") {
    const material = new THREE.MeshStandardMaterial({
      color: "#e74832",
      roughness: 0.72,
    });
    for (let index = 0; index < 6; index += 1) {
      const angle = (index / 6) * Math.PI * 2;
      const piece = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 12, 8),
        material,
      );
      piece.scale.set(1, 0.45, 0.8);
      piece.position.set(Math.cos(angle) * 0.24, 0.1, Math.sin(angle) * 0.17);
      piece.rotation.y = angle;
      piece.castShadow = true;
      pieces.add(piece);
    }
    return pieces;
  }

  const floretMaterial = new THREE.MeshStandardMaterial({
    color: "#3f8f3b",
    roughness: 0.82,
  });
  const stemMaterial = new THREE.MeshStandardMaterial({
    color: "#74a84f",
    roughness: 0.85,
  });
  for (let index = 0; index < 5; index += 1) {
    const angle = (index / 5) * Math.PI * 2;
    const piece = new THREE.Group();
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.05, 0.13, 8),
      stemMaterial,
    );
    const floret = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 7),
      floretMaterial,
    );
    stem.position.y = 0.065;
    floret.position.y = 0.16;
    stem.castShadow = true;
    floret.castShadow = true;
    piece.position.set(Math.cos(angle) * 0.22, 0.02, Math.sin(angle) * 0.16);
    piece.rotation.z = (index % 2 === 0 ? 1 : -1) * 0.2;
    piece.add(stem, floret);
    pieces.add(piece);
  }
  return pieces;
}

function animateChops(
  knife: THREE.Object3D,
  resource: THREE.Object3D,
  duration = 1400,
): Promise<void> {
  const knifeStartY = knife.position.y;
  const uprightRotation = knife.quaternion.clone();
  const resourceStartRotation = resource.rotation.y;
  const rockingRotation = new THREE.Quaternion();
  const localRockAxis = new THREE.Vector3(0, 1, 0);
  return new Promise((resolve) => {
    const startTime = performance.now();
    function update(currentTime: number): void {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const wave = (1 - Math.cos(progress * Math.PI * 8)) / 2;

      knife.position.y = knifeStartY + wave * 0.24;
      rockingRotation.setFromAxisAngle(
        localRockAxis,
        THREE.MathUtils.lerp(0.16, -0.24, wave),
      );
      knife.quaternion.copy(uprightRotation).multiply(rockingRotation);
      resource.rotation.y = resourceStartRotation + Math.sin(progress * Math.PI * 8) * 0.08;
      if (progress < 1) {
        requestAnimationFrame(update);
        return;
      }
      knife.position.y = knifeStartY;
      knife.quaternion.copy(uprightRotation);
      resource.rotation.y = resourceStartRotation;
      resolve();
    }
    requestAnimationFrame(update);
  });
}

export async function animatePrepareDish(
  kitchen: THREE.Group,
  chefId: string,
  resourceId: string,
  counterId: string,
): Promise<void> {
  const chef = kitchen.getObjectByName(chefId);
  const resource = kitchen.getObjectByName(`resource:${resourceId}`);
  const board = kitchen.getObjectByName(`${counterId}:cutting-board`);
  const knife = kitchen.getObjectByName(`${counterId}:knife`);

  if (!chef) throw new Error(`Unknown chef: ${chefId}`);
  if (!resource) throw new Error(`Unknown resource: ${resourceId}`);
  if (!board) throw new Error(`Unknown cutting board for ${counterId}`);
  if (!knife) throw new Error(`Unknown knife for ${counterId}`);
  if (!knife.parent) throw new Error(`Knife for ${counterId} has no parent`);

  kitchen.updateMatrixWorld(true);
  const boardWorld = board.getWorldPosition(new THREE.Vector3());
  const boardTarget = kitchen.worldToLocal(
    boardWorld.clone().add(new THREE.Vector3(0, 0.14, 0)),
  );

  kitchen.attach(resource);
  await animatePosition(resource, boardTarget, 500);
  board.attach(resource);
  resource.position.set(0, 0.12, 0);

  const knifeParent = knife.parent;
  const knifeInitialPosition = knife.position.clone();
  const knifeInitialRotation = knife.rotation.clone();
  const knifeWorld = knife.getWorldPosition(new THREE.Vector3());
  kitchen.attach(knife);

  const handTarget = kitchen.worldToLocal(
    chef.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0.35, 1.05, 0.18)),
  );
  await animatePosition(knife, handTarget, 350);

  const choppingTarget = kitchen.worldToLocal(
    board.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0.18, 0.35, 0)),
  );
  await animatePosition(knife, choppingTarget, 300);
  const uprightRotation = knife.quaternion.clone().multiply(
    new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(1, 0, 0),
      Math.PI / 2,
    ),
  );
  await animateRotation(knife, uprightRotation, 260);
  await animateChops(knife, resource);

  resource.visible = false;
  const chopped = createChoppedVegetable(resourceId);
  chopped.name = `chopped:${resourceId}:${chefId}`;
  board.add(chopped);
  chopped.position.set(0, 0.07, 0);

  const knifeReturnTarget = kitchen.worldToLocal(knifeWorld.clone());
  await animatePosition(knife, knifeReturnTarget, 450);
  knifeParent.attach(knife);
  knife.position.copy(knifeInitialPosition);
  knife.rotation.copy(knifeInitialRotation);
}
