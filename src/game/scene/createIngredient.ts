import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export function createIngredient(
  modelPath: string,
  targetHeight = 0.45
): THREE.Group {
  const ingredient = new THREE.Group();
  const loader = new GLTFLoader();

  loader.load(
    modelPath,
    (gltf) => {
      const model = gltf.scene;

      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      model.updateMatrixWorld(true);

      const originalBox = new THREE.Box3().setFromObject(model);
      const originalSize = originalBox.getSize(new THREE.Vector3());

      if (originalSize.y > 0) {
        model.scale.setScalar(targetHeight / originalSize.y);
      }

      model.updateMatrixWorld(true);

      const boundingBox = new THREE.Box3().setFromObject(model);
      const center = boundingBox.getCenter(new THREE.Vector3());

      model.position.x -= center.x;
      model.position.y -= boundingBox.min.y;
      model.position.z -= center.z;

      ingredient.add(model);
    },
    undefined,
    (error) => {
      console.error(`Could not load ${modelPath}`, error);
    }
  );

  return ingredient;
}
